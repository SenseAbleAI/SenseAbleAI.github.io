import React, { useState, useEffect } from 'react';
import { useUser } from '../../context/UserContext';
import { useNavigate } from 'react-router-dom';
import { userService } from '../../services/userService';
import { IS_DEMO_MODE } from '../../config';
import { AccessibilityNeed, ReadingLevel, ComplexityLevel } from '../../types';
import { getColorPalette } from '../../utils/colorPalettes';
import Button from '../Common/Button';
import AboutProject from '../Common/AboutProject';
import exampleTextsData from '../../mocks/exampleTexts.json';

// Tailwind class names must be literal strings to survive purging.
const personaStyles: Record<string, { avatar: string; pill: string }> = {
  arun: { avatar: 'from-indigo-500 to-blue-600', pill: 'bg-indigo-400/15 text-indigo-100 ring-1 ring-indigo-300/30' },
  maria: { avatar: 'from-rose-500 to-pink-600', pill: 'bg-rose-400/15 text-rose-100 ring-1 ring-rose-300/30' },
  sruti: { avatar: 'from-violet-500 to-purple-600', pill: 'bg-violet-400/15 text-violet-100 ring-1 ring-violet-300/30' },
  george: { avatar: 'from-cyan-500 to-teal-600', pill: 'bg-cyan-400/15 text-cyan-100 ring-1 ring-cyan-300/30' },
};

const countryLabels: Record<string, string> = { india: 'India', usa: 'United States', uk: 'United Kingdom' };

const senseIcons: Record<string, string> = {
  vision: 'M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  hearing: 'M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z',
  cognitive: 'M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25',
};

const passagePreview: Record<string, string> = Object.fromEntries(
  (exampleTextsData.examples as Array<{ persona?: string; original_text?: string }>)
    .filter((ex) => ex.persona && ex.original_text)
    .map((ex) => [ex.persona as string, (ex.original_text as string).replace(/<[^>]+>/g, '').split(/(?<=[.!?])\s/)[0]]),
);

interface UserAccountFormProps {
  isLoginMode?: boolean;
}

interface Persona {
  id: string;
  name: string;
  ageRange: string;
  gender: string;
  country: string;
  languagePreference: string;
  accessibilityCategory: string;
  accessibilitySubOption: string;
  additionalSupport: string;
  bgColor: string;
  description: string;
}

const UserAccountForm: React.FC<UserAccountFormProps> = ({ isLoginMode = false }) => {
  const { user, preferences, setUser, setPreferences } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    // User profile fields (for login mode)
    name: '',
    ageRange: '',
    gender: '',
    country: '',
    languagePreference: '',

    // Accessibility needs (two-level selection for login mode)
    accessibilityCategory: '' as string,
    accessibilitySubOption: '' as string,
    additionalSupport: '',

    // Consent
    consentGiven: false,

    // Legacy fields (for profile edit mode)
    email: user?.email || '',
    accessibilityNeed: 'none' as AccessibilityNeed, // For profile edit mode only
    readingLevel: preferences?.reading_level || 'intermediate' as ReadingLevel,
    preferredComplexity: preferences?.preferred_complexity || 'moderate' as ComplexityLevel,
  });

  // Predefined personas
  const personas: Persona[] = [
    {
      id: 'arun',
      name: 'Arun',
      ageRange: '25-34',
      gender: 'male',
      country: 'india',
      languagePreference: 'english',
      accessibilityCategory: 'vision',
      accessibilitySubOption: 'Colorblind',
      additionalSupport: 'I\'d prefer examples with Indian context',
      bgColor: '#e0e7ff',
      description: 'Arun is a young professional from India. He is colorblind, so he benefits from clear, color-safe visuals. He prefers examples with Indian context.',
    },
    {
      id: 'maria',
      name: 'Maria',
      ageRange: '35-44',
      gender: 'female',
      country: 'usa',
      languagePreference: 'english',
      accessibilityCategory: 'cognitive',
      accessibilitySubOption: 'Dyslexia',
      additionalSupport: 'I love knowing about other cultures',
      bgColor: '#fce7f3',
      description: 'Maria is a mid-career professional from the U.S. She has dyslexia and finds clear, readable content helpful. She loves learning about other cultures.',
    },
    {
      id: 'sruti',
      name: 'Sruti',
      ageRange: '18-24',
      gender: 'female',
      country: 'india',
      languagePreference: 'english',
      accessibilityCategory: 'hearing',
      accessibilitySubOption: 'Hard of hearing',
      additionalSupport: "I can hear some sounds. Please explain unfamiliar terms and keep the tone conversational.",
      bgColor: '#ede9fe',
      description: 'Sruti is a college-aged student from India. She is hard of hearing with some partial sense of sound, and prefers unfamiliar terms clarified in a conversational style.',
    },
    {
      id: 'george',
      name: 'George',
      ageRange: '45-54',
      gender: 'male',
      country: 'uk',
      languagePreference: 'english',
      accessibilityCategory: 'hearing',
      accessibilitySubOption: 'Deaf',
      additionalSupport: '',
      bgColor: '#cffafe',
      description: 'George is a Deaf professional from the U.K. He prefers information that doesn\'t rely on audio alone.',
    },
  ];

  // Accessibility options structure
  const accessibilityOptions = [
    { id: 'none', label: 'None', options: [] },
    { id: 'vision', label: 'Vision', options: ['Colorblind', 'Low vision'] },
    { id: 'hearing', label: 'Hearing', options: ['Mild hearing loss', 'Hard of hearing', 'Deaf'] },
    { id: 'smell', label: 'Smell (Olfactory)', options: ['Anosmia', 'Hyposmia'] },
    { id: 'cognitive', label: 'Cognitive', options: ['Dyslexia', 'ADHD'] },
    { id: 'others', label: 'Others', options: [] },
  ];

  const [selectedPersona, setSelectedPersona] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAboutModal, setShowAboutModal] = useState(false);

  // Helper to convert category/sub-option to AccessibilityNeed type
  const getAccessibilityNeed = (): AccessibilityNeed => {
    if (formData.accessibilityCategory === 'none' || !formData.accessibilitySubOption) {
      return 'none';
    }

    const subOption = formData.accessibilitySubOption.toLowerCase();
    if (subOption.includes('colorblind')) return 'colorblind';
    if (subOption.includes('low vision')) return 'low-vision';
    if (subOption.includes('dyslexia')) return 'dyslexia';
    if (subOption.includes('adhd') || subOption.includes('cognitive')) return 'cognitive';
    return 'other';
  };

  // Handler to reset sub-option when category changes
  const handleCategoryChange = (category: string) => {
    setFormData({
      ...formData,
      accessibilityCategory: category,
      accessibilitySubOption: '', // Reset sub-option
    });
  };

  // Handler for persona selection
  const handlePersonaSelect = (persona: Persona) => {
    setSelectedPersona(persona.id);
    setFormData({
      ...formData,
      name: persona.name,
      ageRange: persona.ageRange,
      gender: persona.gender,
      country: persona.country,
      languagePreference: persona.languagePreference,
      accessibilityCategory: persona.accessibilityCategory,
      accessibilitySubOption: persona.accessibilitySubOption,
      additionalSupport: persona.additionalSupport,
      consentGiven: false,
    });
  };

  // Check if all mandatory fields are filled (for login mode)
  const isFormValid = () => {
    if (isLoginMode) {
      if (IS_DEMO_MODE) return selectedPersona !== null;

      const accessibilityValid = formData.accessibilityCategory !== '' &&
        (formData.accessibilityCategory === 'none' || formData.accessibilitySubOption !== '');

      return (
        formData.name.trim() !== '' &&
        formData.ageRange !== '' &&
        formData.gender !== '' &&
        formData.country !== '' &&
        formData.languagePreference !== '' &&
        accessibilityValid &&
        formData.consentGiven
      );
    }
    return true; // Profile edit mode doesn't need validation
  };

  // In the live webapp, each visitor should start with a blank profile to fill in.
  // Clear any stale persisted profile so the form is empty and submitting registers anew.
  useEffect(() => {
    if (!IS_DEMO_MODE && isLoginMode) {
      setUser(null);
      setPreferences(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoginMode) return;
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name,
        email: user.email,
      }));
    }
    if (preferences) {
      setFormData(prev => ({
        ...prev,
        accessibilityNeed: preferences.accessibility_need || 'none', // For profile edit mode
        readingLevel: preferences.reading_level || 'intermediate',
        preferredComplexity: preferences.preferred_complexity || 'moderate',
        // Load saved profile data from other_preferences
        ageRange: (preferences.other_preferences?.ageRange as string) || '',
        gender: (preferences.other_preferences?.gender as string) || '',
        country: (preferences.other_preferences?.country as string) || '',
        languagePreference: (preferences.other_preferences?.languagePreference as string) || '',
        accessibilityCategory: (preferences.other_preferences?.accessibilityCategory as string) || '',
        accessibilitySubOption: (preferences.other_preferences?.accessibilitySubOption as string) || '',
        additionalSupport: (preferences.other_preferences?.additionalSupport as string) || '',
        consentGiven: preferences.other_preferences?.consentGiven === true,
      }));
    }
  }, [user, preferences]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('=== SUBMIT STARTED ===');
    console.log('Current user state:', user);
    console.log('Form data:', formData);

    try {
      if (!user) {
        console.log('=== NEW USER REGISTRATION PATH ===');
        
        console.log('Step 1: Calling register API with name:', formData.name);
        
        // Register user with name and profile data
        const registrationData = isLoginMode ? {
          name: formData.name,
          ageRange: formData.ageRange,
          gender: formData.gender,
          country: formData.country,
          languagePreference: formData.languagePreference,
          accessibilityCategory: formData.accessibilityCategory,
          accessibilitySubOption: formData.accessibilitySubOption,
          additionalSupport: formData.additionalSupport,
        } : {
          name: formData.name,
          email: formData.email,
        };

        const newUser = await userService.register(registrationData);

        console.log('Step 2: Register API returned:', newUser);

        if (!newUser || !newUser.id) {
          throw new Error('User object missing id field');
        }

        console.log('Step 3: Calling setUser with:', newUser);
        setUser(newUser);

        // Use the accessibility need from the category/sub-option
        const primaryAccessibilityNeed: AccessibilityNeed = getAccessibilityNeed();

        // Create preferences
        const colorPalette = getColorPalette(primaryAccessibilityNeed);
        console.log('Step 4: Creating preferences for user ID:', newUser.id);
        
        const newPreferences = await userService.updatePreferences(newUser.id, {
          accessibility_need: primaryAccessibilityNeed,
          reading_level: formData.readingLevel,
          preferred_complexity: formData.preferredComplexity,
          color_palette: colorPalette,
          other_preferences: isLoginMode ? {
            ageRange: formData.ageRange,
            gender: formData.gender,
            country: formData.country,
            languagePreference: formData.languagePreference,
            accessibilityCategory: formData.accessibilityCategory,
            accessibilitySubOption: formData.accessibilitySubOption,
            additionalSupport: formData.additionalSupport,
            consentGiven: formData.consentGiven,
          } : undefined,
        });
        
        console.log('Step 5: Preferences created:', newPreferences);
        setPreferences(newPreferences);
        console.log('=== REGISTRATION COMPLETE ===');
      } else {
        console.log('=== UPDATE EXISTING USER PATH ===');
        // Update existing user
        console.log('Step 1: Current user:', user);
        console.log('Step 1a: user.id:', user.id);
        
        if (!user.id) {
          throw new Error('User ID is missing from user object');
        }
        
        console.log('Step 2: Updating profile for user ID:', user.id);
        const updatedUser = await userService.updateProfile(user.id, {
          name: formData.name,
          email: formData.email || user.email,
        });
        // Push the updated record back into context, otherwise the previously
        // selected persona's name sticks and drives the wrong example text.
        setUser(updatedUser);

        const primaryAccessibilityNeed = getAccessibilityNeed();
        const colorPalette = getColorPalette(primaryAccessibilityNeed);
        console.log('Step 3: Updating preferences for user ID:', user.id);
        const updatedPreferences = await userService.updatePreferences(user.id, {
          accessibility_need: primaryAccessibilityNeed,
          reading_level: formData.readingLevel,
          preferred_complexity: formData.preferredComplexity,
          color_palette: colorPalette,
          other_preferences: {
            ageRange: formData.ageRange,
            gender: formData.gender,
            country: formData.country,
            languagePreference: formData.languagePreference,
            accessibilityCategory: formData.accessibilityCategory,
            accessibilitySubOption: formData.accessibilitySubOption,
            additionalSupport: formData.additionalSupport,
            consentGiven: formData.consentGiven,
          },
        });
        console.log('Step 4: Preferences updated:', updatedPreferences);
        setPreferences(updatedPreferences);
        console.log('=== UPDATE COMPLETE ===');
      }

      console.log('Navigating to rephrase page...');
      navigate('/rephrase');
    } catch (err: any) {
      console.error('=== ERROR CAUGHT ===');
      console.error('Error type:', err.constructor.name);
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      console.error('Error object:', err);
      console.error('Error response:', err.response);
      console.error('Error response data:', err.response?.data);
      
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to save user information. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
      console.log('=== SUBMIT FINISHED ===');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {isLoginMode ? (
        <div className="min-h-screen flex flex-col lg:flex-row">
          {IS_DEMO_MODE && (
          <main className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-slate-100">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
              <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl" />
              <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />
            </div>

            <form id="persona-form" onSubmit={handleSubmit} className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col px-5 pb-32 pt-6 md:pt-8">
              <nav className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-300 hover:text-white"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                  </svg>
                  Overview
                </button>
                <span className="bg-gradient-to-r from-sky-300 via-indigo-300 to-violet-300 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                  SenseAble
                </span>
                <button
                  type="button"
                  onClick={() => setShowAboutModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-300 hover:text-white"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                  </svg>
                  About
                </button>
              </nav>

              <ol className="mx-auto mt-8 flex w-full max-w-xl items-center gap-2 text-xs font-medium sm:text-sm" aria-label="Walkthrough steps">
                {['Choose a reader', 'Analyze phrases', 'Compare rewrites'].map((label, i) => (
                  <li key={label} className="flex flex-1 items-center gap-2" aria-current={i === 0 ? 'step' : undefined}>
                    <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${i === 0 ? 'bg-sky-400 text-slate-950' : 'border border-white/20 text-slate-300'}`}>
                      {i + 1}
                    </span>
                    <span className={i === 0 ? 'text-white' : 'text-slate-400'}>{label}</span>
                    {i < 2 && <span className="hidden h-px flex-1 bg-white/15 sm:block" aria-hidden="true" />}
                  </li>
                ))}
              </ol>

              <header className="mt-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">Choose a simulated reader</h1>
                <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
                  Each reader comes with a passage and saved SenseAble output. See which phrases are flagged for them and how the text is adapted.
                </p>
                <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/10 px-4 py-1.5 text-sm text-amber-100">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                  </svg>
                  Static walkthrough: precomputed examples, no model runs here
                </p>
              </header>

              <div className="mt-8 grid gap-4 sm:grid-cols-2" role="group" aria-label="Simulated readers">
                {personas.map((persona) => {
                  const style = personaStyles[persona.id];
                  const selected = selectedPersona === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => handlePersonaSelect(persona)}
                      disabled={loading}
                      aria-pressed={selected}
                      className={`group relative flex flex-col rounded-2xl border p-5 text-left transition-all focus-visible:outline-2 focus-visible:outline-sky-300 ${
                        selected
                          ? 'border-sky-400 bg-sky-400/10 shadow-lg shadow-sky-900/40'
                          : 'border-white/10 bg-white/[0.04] hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.07]'
                      }`}
                    >
                      {selected && (
                        <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-sky-400 text-slate-950" aria-hidden="true">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                        </span>
                      )}
                      <span className="flex items-center gap-3">
                        <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-lg font-bold text-white ${style.avatar}`} aria-hidden="true">
                          {persona.name.charAt(0)}
                        </span>
                        <span>
                          <span className="block text-lg font-semibold text-white">{persona.name}</span>
                          <span className="block text-sm text-slate-400">
                            {countryLabels[persona.country] || persona.country} · {persona.ageRange.replace('-', '–')}
                          </span>
                        </span>
                      </span>
                      <span className={`mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${style.pill}`}>
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d={senseIcons[persona.accessibilityCategory]} />
                        </svg>
                        {persona.accessibilitySubOption}
                      </span>
                      <span className="mt-3 block text-sm leading-relaxed text-slate-300">{persona.description}</span>
                      {passagePreview[persona.id] && (
                        <span className="mt-4 block border-l-2 border-white/15 pl-3 text-sm italic leading-relaxed text-slate-400 line-clamp-2">
                          “{passagePreview[persona.id]}”
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {error && <p role="alert" className="mt-4 text-center text-red-300">{error}</p>}
            </form>

            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-slate-950/90 backdrop-blur">
              <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
                <p className="text-sm text-slate-300" aria-live="polite">
                  {selectedPersona
                    ? <>Selected: <span className="font-semibold text-white">{formData.name}</span> · {formData.accessibilitySubOption}</>
                    : 'Select one of the four readers above to continue.'}
                </p>
                <button
                  type="submit"
                  form="persona-form"
                  disabled={loading || !isFormValid()}
                  className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${
                    selectedPersona && !loading
                      ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg shadow-indigo-900/40 hover:from-sky-400 hover:to-indigo-400'
                      : 'cursor-not-allowed border border-white/20 bg-white/10 text-slate-200'
                  }`}
                >
                  {loading ? 'Opening…' : selectedPersona ? `Open ${formData.name}'s example` : 'Select a reader to continue'}
                  {selectedPersona && !loading && (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* About Modal */}
            {showAboutModal && (
              <AboutProject isModal={true} onClose={() => setShowAboutModal(false)} />
            )}
          </main>
          )}

          {/* Left Side - Brand panel (webapp) */}
          {!IS_DEMO_MODE && (
          <div className="relative w-full lg:w-1/2 overflow-hidden bg-slate-950 text-slate-100 flex flex-col justify-center p-8 md:p-12 lg:p-16">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-violet-600/25 blur-3xl" />
            </div>
            <div className="relative z-10 max-w-md">
              <div className="flex items-center gap-2">
                <h1 className="bg-gradient-to-r from-sky-300 via-indigo-300 to-violet-300 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent md:text-5xl">
                  SenseAble
                </h1>
                <button
                  type="button"
                  onClick={() => setShowAboutModal(true)}
                  className="text-slate-400 transition-colors hover:text-slate-200 focus:outline-none"
                  aria-label="About SenseAble"
                  title="Learn more about SenseAble"
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                  </svg>
                </button>
              </div>
              <p className="mt-3 text-lg text-slate-300">
                Adapting, not deleting, sensory-rich text for diverse readers.
              </p>

              <div className="mt-8 space-y-5">
                {[
                  {
                    title: 'Sensory-aware detection',
                    body: 'Finds sight, sound, smell, taste, touch and cross-sensory phrases in your text.',
                    d: 'M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
                  },
                  {
                    title: 'Cultural grounding',
                    body: 'Explains unfamiliar references and bridges them to your background.',
                    d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0a8.949 8.949 0 0 0 4.951-1.488M3.049 8.5h17.902M3.049 15.5h13.902M12 3c2.5 2.5 3 6 3 9s-.5 6.5-3 9c-2.5-2.5-3-6-3-9s.5-6.5 3-9Z',
                  },
                  {
                    title: 'Adaptive rewrites, not deletion',
                    body: 'Rewrites text to be accessible while preserving its meaning and intent.',
                    d: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z',
                  },
                ].map((f) => (
                  <div key={f.title} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d={f.d} />
                      </svg>
                    </div>
                    <div>
                      <p className="font-semibold text-white">{f.title}</p>
                      <p className="text-sm text-slate-400">{f.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-10 text-xs text-slate-500">
                Tell us a little about yourself so we can personalize your rewrites.
              </p>
            </div>

            {/* About Modal (webapp) */}
            {showAboutModal && (
              <AboutProject isModal={true} onClose={() => setShowAboutModal(false)} />
            )}
          </div>
          )}

          {/* Right Side - Form */}
          {!IS_DEMO_MODE && (
          <div className="w-full lg:w-1/2 bg-gradient-to-br from-slate-50 to-purple-50">
            <div className="flex items-center justify-center p-4 md:p-6 lg:p-8">
              <div className="max-w-md w-full bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 p-5 md:p-7 lg:p-8 my-4">
              <div className="mb-5 md:mb-7">
                <h2 className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-2xl font-bold text-transparent">
                  Tell us about yourself
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  We use this to personalize how your text is adapted. Fields marked * are required.
                </p>
              </div>

              {error && (
                <div className="mb-4 md:mb-6 p-3 md:p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-xs md:text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4 lg:space-y-5">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Ali"
                    className="w-full px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    required
                    disabled={IS_DEMO_MODE}
                  />
                </div>

                {/* Age Range and Gender */}
                <div className="grid grid-cols-2 gap-2 md:gap-3 lg:gap-4">
                  <div>
                    <label htmlFor="ageRange" className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
                      Age Range <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="ageRange"
                      value={formData.ageRange}
                      onChange={(e) => setFormData({ ...formData, ageRange: e.target.value })}
                      className="w-full px-2 md:px-3 lg:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      required
                      disabled={IS_DEMO_MODE}
                    >
                      <option value="">Select</option>
                      <option value="18-24">18–24</option>
                      <option value="25-34">25–34</option>
                      <option value="35-44">35–44</option>
                      <option value="45-54">45–54</option>
                      <option value="55+">55+</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="gender" className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="gender"
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-2 md:px-3 lg:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      required
                      disabled={IS_DEMO_MODE}
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="others">Others</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>
                </div>

                {/* Country and Language */}
                <div className="grid grid-cols-2 gap-2 md:gap-3 lg:gap-4">
                  <div>
                    <label htmlFor="country" className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
                      Country <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="country"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-2 md:px-3 lg:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      required
                      disabled={IS_DEMO_MODE}
                    >
                      <option value="">Select</option>
                      <option value="india">India</option>
                      <option value="usa">United States</option>
                      <option value="uk">United Kingdom</option>
                      <option value="canada">Canada</option>
                      <option value="australia">Australia</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="languagePreference" className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
                      Language Preference <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="languagePreference"
                      value={formData.languagePreference}
                      onChange={(e) => setFormData({ ...formData, languagePreference: e.target.value })}
                      className="w-full px-2 md:px-3 lg:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      required
                      disabled={IS_DEMO_MODE}
                    >
                      <option value="">Select</option>
                      <option value="english">English</option>
                      <option value="hindi">Hindi</option>
                      <option value="bengali">Bengali</option>
                    </select>
                  </div>
                </div>

                {/* Accessibility Needs */}
                <div>
                  <label className="block text-xs md:text-sm font-medium text-gray-700 mb-2 md:mb-3">
                    Do you have any accessibility needs? <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5 md:gap-2">
                    {accessibilityOptions.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleCategoryChange(option.id)}
                        className={`px-2.5 md:px-3 lg:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-all ${
                          formData.accessibilityCategory === option.id
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                        disabled={IS_DEMO_MODE}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  {/* Sub-option dropdown or text input */}
                  {formData.accessibilityCategory && formData.accessibilityCategory !== 'none' && (
                    <div className="mt-2 md:mt-3">
                      {formData.accessibilityCategory === 'others' ? (
                        <input
                          type="text"
                          id="accessibilitySubOption"
                          value={formData.accessibilitySubOption}
                          onChange={(e) => setFormData({ ...formData, accessibilitySubOption: e.target.value })}
                          placeholder="Please specify..."
                          className="w-full px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                          required
                          disabled={IS_DEMO_MODE}
                        />
                      ) : (
                        <select
                          id="accessibilitySubOption"
                          value={formData.accessibilitySubOption}
                          onChange={(e) => setFormData({ ...formData, accessibilitySubOption: e.target.value })}
                          className="w-full px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                          required
                          disabled={IS_DEMO_MODE}
                        >
                          <option value="">Select option</option>
                          {accessibilityOptions
                            .find((opt) => opt.id === formData.accessibilityCategory)
                            ?.options.map((subOption) => (
                              <option key={subOption} value={subOption}>
                                {subOption}
                              </option>
                            ))}
                        </select>
                      )}
                    </div>
                  )}
                </div>

                {/* Additional Information */}
                <div>
                  <label htmlFor="additionalSupport" className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
                    Anything else we should know? <span className="text-gray-500">(Optional)</span>
                  </label>
                  <textarea
                    id="additionalSupport"
                    value={formData.additionalSupport}
                    onChange={(e) => setFormData({ ...formData, additionalSupport: e.target.value })}
                    placeholder="Share any additional information..."
                    rows={1}
                    className="w-full px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 resize-none"
                    disabled={IS_DEMO_MODE}
                  />
                </div>

                {/* Consent */}
                <div className="pt-1 md:pt-2">
                  <label className="flex items-start gap-2 md:gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.consentGiven}
                      onChange={(e) => setFormData({ ...formData, consentGiven: e.target.checked })}
                      className="mt-0.5 h-4 w-4 md:h-5 md:w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      required
                    />
                    <span className="text-xs md:text-sm text-gray-700">
                      I consent to my information being stored and used to enhance the system{' '}
                      <span className="text-red-500">*</span>
                    </span>
                  </label>
                </div>

                {/* Proceed Button */}
                <div className="pt-2 md:pt-3">
                  <button
                    type="submit"
                    disabled={loading || !isFormValid()}
                    className={`w-full py-2.5 md:py-3 px-4 md:px-6 rounded-lg font-semibold text-sm md:text-base text-white transition-all ${
                      loading || !isFormValid()
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg'
                    }`}
                  >
                    {loading ? 'Processing...' : 'Proceed'}
                  </button>
                </div>
              </form>
              </div>
            </div>
          </div>
          )}
        </div>
      ) : (
        // Profile Edit Mode: Original centered layout
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white shadow-lg rounded-lg p-8">
              <h2 className="text-3xl font-bold mb-2 text-gray-900">
                Update Your Profile
              </h2>
              <p className="text-gray-600 mb-8">
                Tell us about yourself to personalize your experience
              </p>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* Profile Edit Mode - Full Form with All Fields */}
                {/* User Profile Section */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-800">Personal Information</h3>
                  
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="ageRange" className="block text-sm font-medium text-gray-700 mb-1">
                      Age Range
                    </label>
                    <select
                      id="ageRange"
                      value={formData.ageRange}
                      onChange={(e) => setFormData({ ...formData, ageRange: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Select age range</option>
                      <option value="18-24">18–24</option>
                      <option value="25-34">25–34</option>
                      <option value="35-44">35–44</option>
                      <option value="45-54">45–54</option>
                      <option value="55+">55+</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <select
                      id="gender"
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="others">Others</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                      Country
                    </label>
                    <select
                      id="country"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Select country</option>
                      <option value="india">India</option>
                      <option value="usa">United States</option>
                      <option value="uk">United Kingdom</option>
                      <option value="canada">Canada</option>
                      <option value="australia">Australia</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="languagePreference" className="block text-sm font-medium text-gray-700 mb-1">
                      Language Preference
                    </label>
                    <select
                      id="languagePreference"
                      value={formData.languagePreference}
                      onChange={(e) => setFormData({ ...formData, languagePreference: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Select language</option>
                      <option value="english">English</option>
                      <option value="hindi">Hindi</option>
                      <option value="bengali">Bengali</option>
                    </select>
                  </div>
                </div>

                {/* Legacy Accessibility Preferences */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-800">Display Preferences</h3>
                  
                  <div>
                    <label htmlFor="accessibilityNeed" className="block text-sm font-medium text-gray-700 mb-1">
                      Primary Accessibility Mode
                    </label>
                    <select
                      id="accessibilityNeed"
                      value={formData.accessibilityNeed}
                      onChange={(e) => setFormData({ ...formData, accessibilityNeed: e.target.value as AccessibilityNeed })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="none">None</option>
                      <option value="colorblind">Colorblind</option>
                      <option value="dyslexia">Dyslexia</option>
                      <option value="low-vision">Low Vision</option>
                      <option value="cognitive">Cognitive</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="readingLevel" className="block text-sm font-medium text-gray-700 mb-1">
                      Reading Level
                    </label>
                    <select
                      id="readingLevel"
                      value={formData.readingLevel}
                      onChange={(e) => setFormData({ ...formData, readingLevel: e.target.value as ReadingLevel })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="basic">Basic</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="preferredComplexity" className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred Text Complexity
                    </label>
                    <select
                      id="preferredComplexity"
                      value={formData.preferredComplexity}
                      onChange={(e) => setFormData({ ...formData, preferredComplexity: e.target.value as ComplexityLevel })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="simple">Simple - Easy to understand</option>
                      <option value="moderate">Moderate - Balanced</option>
                      <option value="complex">Complex - Detailed</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/rephrase')}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserAccountForm;
