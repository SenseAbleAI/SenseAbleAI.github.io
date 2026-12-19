import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Common/Button';
import Header from '../components/Common/Header';
import Chat from '../components/RephraseText/Chat';
import ProfileEdit from '../components/RephraseText/ProfileEdit';
import RewritePane from '../components/RephraseText/RewritePane';
import SuggestionsPanel, { SuggestionsPanelRef } from '../components/RephraseText/SuggestionsPanel';
import TextEditor, { TextEditorRef } from '../components/RephraseText/TextEditor';
import { useUser } from '../context/UserContext';
import { cleanTaggedText, getAllExamples, getHighlightsFromExample, getSuggestionsFromExample, mockCustomRephrase } from '../mocks/analyzeData';
import { analyzeService } from '../services/analyzeService';
import { IS_DEMO_MODE } from '../config';
import { FamiliarityLevel, Suggestion, TextHighlight } from '../types';
import { defaultColorPalette } from '../utils/colorPalettes';

const RephraseTextPage: React.FC = () => {
  const { user, preferences } = useUser();
  const navigate = useNavigate();

  const example = IS_DEMO_MODE
    ? getAllExamples().find(item => item.persona === user?.name.toLowerCase())
    : undefined;
  const exampleText = example ? cleanTaggedText(example.original_text) : '';
  const [originalText, setOriginalText] = useState(exampleText);
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [showRewritePane, setShowRewritePane] = useState(false);
  const [gentleRewrite, setGentleRewrite] = useState('');
  const [fullRewrite, setFullRewrite] = useState('');
  const [gentleUnderlines, setGentleUnderlines] = useState<Array<{start_index: number, end_index: number}>>([]);
  const [fullUnderlines, setFullUnderlines] = useState<Array<{start_index: number, end_index: number}>>([]);
  const [loading, setLoading] = useState(false);
  const [hoveredHighlightId, setHoveredHighlightId] = useState<string | null>(null);
  const [acceptedReplacements, setAcceptedReplacements] = useState<Map<number, string>>(new Map());
  const [activeTab, setActiveTab] = useState<'tags' | 'profile' | 'chat'>('profile');
  const [textSize, setTextSize] = useState(16); // Base text size in pixels

  const suggestionsPanelRef = useRef<SuggestionsPanelRef>(null);
  const textEditorRef = useRef<TextEditorRef>(null);

  const colorPalette = preferences?.color_palette || defaultColorPalette;

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Re-render highlights when accessibility preferences change
  useEffect(() => {
    // Force re-render of TextEditor component when color palette changes
    if (isAnalyzed && highlights.length > 0) {
      // Trigger a re-render by creating new array reference
      setHighlights(prev => [...prev]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences?.color_palette, preferences?.accessibility_need, isAnalyzed]);

  // Count tags by familiarity level
  const tagCounts = highlights.reduce((acc, h) => {
    if (h.familiarityLevel) {
      acc[h.familiarityLevel] = (acc[h.familiarityLevel] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const buildProfile = (): Record<string, unknown> => {
    const other = (preferences?.other_preferences || {}) as Record<string, unknown>;
    const subOption = other.accessibilitySubOption as string | undefined;
    return {
      accessibility_need: preferences?.accessibility_need,
      reading_level: preferences?.reading_level,
      country: other.country,
      culture: other.country,
      language: other.languagePreference,
      // Category + sub-option carry the actual modality (e.g. hearing / "Deaf");
      // accessibility_need alone collapses those to "other".
      accessibility_category: other.accessibilityCategory,
      impairments: subOption ? [subOption] : [],
      notes: other.additionalSupport,
    };
  };

  const handleAnalyze = async () => {
    if (!originalText.trim()) return;

    setLoading(true);
    setShowRewritePane(false);

    try {
      let analyzed: TextHighlight[];
      let newSuggestions: Suggestion[];
      if (example) {
        analyzed = getHighlightsFromExample(example.id);
        newSuggestions = getSuggestionsFromExample(example.id);
      } else {
        const res = await analyzeService.analyze(originalText, buildProfile());
        analyzed = res.highlights;
        newSuggestions = res.suggestions;
      }
      setHighlights(analyzed);
      setSuggestions(newSuggestions);
      setIsAnalyzed(true);
      setActiveTab('tags'); // Switch to tags tab after analyze
    } catch (err) {
      console.error('Analyze failed', err);
      alert('Analysis failed. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleRewrite = async () => {
    if (!isAnalyzed) return;

    setLoading(true);

    try {
      let gentle: { text: string; underlines?: Array<{ start_index: number; end_index: number }> };
      let full: { text: string; underlines?: Array<{ start_index: number; end_index: number }> };
      if (example) {
        gentle = { text: example.gentle_rewrite };
        full = { text: example.full_rewrite };
      } else {
        const res = await analyzeService.rewrite(
          originalText,
          buildProfile(),
          highlights.map(h => h.text)
        );
        gentle = res.gentle;
        full = res.full;
      }
      setGentleRewrite(gentle.text);
      setFullRewrite(full.text);
      setGentleUnderlines(gentle.underlines || []);
      setFullUnderlines(full.underlines || []);
      setShowRewritePane(true);
    } catch (err) {
      console.error('Rewrite failed', err);
      alert('Rewrite failed. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddHighlight = (highlight: TextHighlight) => {
    setHighlights([...highlights, highlight]);
  };

  const handleUpdateHighlight = (id: string, level: FamiliarityLevel) => {
    const highlight = highlights.find(h => h.id === id);
    
    setHighlights(highlights.map(h =>
      h.id === id ? { ...h, familiarityLevel: level } : h
    ));

    // Also update the corresponding suggestion
    if (highlight) {
      setSuggestions(suggestions.map(s =>
        s.phrase === highlight.text ? { ...s, tag: level } : s
      ));
    }
  };

  const handleRemoveHighlight = (id: string) => {
    const removed = highlights.find(h => h.id === id);
    setHighlights(highlights.filter(h => h.id !== id));
    if (removed) {
      setSuggestions(suggestions.filter(s =>
        s.position.start !== removed.start || s.position.end !== removed.end
      ));
    }
  };

  const handleReset = () => {
    setOriginalText(exampleText);
    setHighlights([]);
    setSuggestions([]);
    setIsAnalyzed(false);
    setShowRewritePane(false);
    setGentleRewrite('');
    setFullRewrite('');
    setGentleUnderlines([]);
    setFullUnderlines([]);
    setAcceptedReplacements(new Map());
    setHoveredHighlightId(null);
    setActiveTab('profile'); // Switch back to profile tab on reset
  };

  const handleAcceptRewrite = (version: 'gentle' | 'full', text: string) => {
    // Clean tags from the rewrite before setting as original text
    const cleanText = cleanTaggedText(text);
    setOriginalText(cleanText);
    // Reset states to allow iteration
    setHighlights([]);
    setIsAnalyzed(false);
    setShowRewritePane(false);
    setGentleRewrite('');
    setFullRewrite('');
    setActiveTab(IS_DEMO_MODE ? 'profile' : 'chat');
  };

  const handleAccept = (phrase: string, replacement: string) => {
    // Find the highlight for this phrase
    const highlight = highlights.find(h => h.text === phrase);
    if (!highlight) return;

    // Replace the text
    const newText = originalText.replace(phrase, replacement);
    setOriginalText(newText);

    // Calculate the length difference
    const lengthDiff = replacement.length - phrase.length;

    // Update all subsequent highlights' positions
    const updatedHighlights = highlights
      .filter(h => h.id !== highlight.id) // Remove the accepted highlight
      .map(h => {
        if (h.start > highlight.start) {
          // Adjust positions for highlights after the replaced text
          return {
            ...h,
            start: h.start + lengthDiff,
            end: h.end + lengthDiff,
          };
        }
        return h;
      });

    setHighlights(updatedHighlights);

    // Update suggestions to remove the accepted one
    setSuggestions(suggestions.filter(s => s.phrase !== phrase));
  };

  const handleIgnore = (phrase: string) => {
    const highlight = highlights.find(h => h.text === phrase);
    if (highlight) {
      handleRemoveHighlight(highlight.id);
    }
  };

  const handleHighlightClick = (highlightId: string) => {
    // Scroll to the corresponding suggestion
    suggestionsPanelRef.current?.scrollToSuggestion(highlightId);
  };

  const handleCustomRephrase = (instruction: string) => {
    // Handle custom rephrasing based on user instruction
    // Simulate custom modification (in real app, this would be an API call)
    setTimeout(() => {
      const modifiedText = mockCustomRephrase(originalText, instruction);
      setOriginalText(modifiedText);

      // Reset analysis state to allow re-analyzing the modified text
      setHighlights([]);
      setSuggestions([]);
      setIsAnalyzed(false);
      setShowRewritePane(false);
    }, 500);
  };

  const handleChangeTagClick = (highlightId: string) => {
    // Trigger the TextEditor's edit menu for this highlight
    textEditorRef.current?.showEditMenuForHighlight(highlightId);
  };

  if (!user) {
    return null;
  }

  if (IS_DEMO_MODE && !example) {
    return (
      <main className="mx-auto max-w-xl p-8">
        <p role="alert" className="mb-4">There is no saved example for this profile.</p>
        <Button onClick={() => navigate('/login')}>Choose a simulated reader</Button>
      </main>
    );
  }

  const acceptedExample = IS_DEMO_MODE && !isAnalyzed && originalText !== exampleText;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Text Input/Editor */}
            <div className="bg-white rounded-xl shadow-sm ring-1 ring-gray-100 p-5">
              <div className="flex justify-between items-center mb-3">
                <h2 id="passage-title" className="text-lg font-semibold text-gray-900">
                  {isAnalyzed ? 'Analyzed Text' : acceptedExample ? 'Accepted Rewrite' : 'Original Text'}
                </h2>
                <div className="flex items-center gap-4">
                  {/* Text Size Slider */}
                  <div className="flex items-center gap-2">
                    <label htmlFor="textSizeSlider" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                      Text Size:
                    </label>
                    <input
                      id="textSizeSlider"
                      type="range"
                      min="12"
                      max="24"
                      value={textSize}
                      onChange={(e) => setTextSize(Number(e.target.value))}
                      className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                  {isAnalyzed && (
                    <button
                      onClick={handleReset}
                      className="px-3 py-1.5 text-base text-gray-600 hover:text-gray-800 hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors"
                    >
                      ↻ Start Over
                    </button>
                  )}
                </div>
              </div>

              {IS_DEMO_MODE && (
                <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
                  <strong>Static example: {user.name}.</strong> Analyze shows saved tags. Rewrite displays two
                  precomputed versions. Changing a tag does not generate new text.
                </p>
              )}

              {!isAnalyzed ? (
                <textarea
                  aria-labelledby="passage-title"
                  value={originalText}
                  readOnly={IS_DEMO_MODE}
                  onChange={(e) => setOriginalText(e.target.value)}
                  placeholder={IS_DEMO_MODE ? undefined : 'Paste or type the text you want to analyze and rephrase...'}
                  className="w-full min-h-[300px] p-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none resize-none leading-relaxed"
                  style={{ fontSize: `${textSize}px` }}
                />
              ) : (
                <TextEditor
                  ref={textEditorRef}
                  text={originalText}
                  onTextChange={setOriginalText}
                  highlights={highlights}
                  onAddHighlight={handleAddHighlight}
                  onUpdateHighlight={handleUpdateHighlight}
                  onRemoveHighlight={handleRemoveHighlight}
                  colorPalette={colorPalette}
                  hoveredHighlightId={hoveredHighlightId}
                  onHighlightHover={setHoveredHighlightId}
                  acceptedReplacements={acceptedReplacements}
                  onHighlightClick={handleHighlightClick}
                  textSize={textSize}
                />
              )}

              <div className="flex justify-center mt-4">
                <Button
                  onClick={acceptedExample ? handleReset : isAnalyzed ? handleRewrite : handleAnalyze}
                  disabled={loading || !originalText.trim()}
                  className="px-8"
                >
                  {loading ? 'Processing...' : acceptedExample ? 'Replay example' : isAnalyzed ? 'Rewrite' : 'Analyze'}
                </Button>
              </div>

              {isAnalyzed && (
                <div className="mt-3 p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
                  <p className="text-sm text-blue-700">
                    <strong>Tip:</strong> Inspect explanations in the Tags panel, change a familiarity tag, or select Rewrite to compare both versions.
                  </p>
                </div>
              )}
            </div>

            {/* Rewrite Pane - Shows below main content after clicking Rewrite */}
            {showRewritePane && (
              <RewritePane
                gentleRewrite={gentleRewrite}
                fullRewrite={fullRewrite}
                gentleUnderlines={gentleUnderlines}
                fullUnderlines={fullUnderlines}
                originalText={originalText}
                highlights={highlights}
                onAccept={handleAcceptRewrite}
                textSize={textSize}
              />
            )}

          </div>

          {/* Sidebar */}
          <div className="space-y-4 lg:sticky lg:top-8 lg:max-h-[calc(100vh-6rem)] lg:flex lg:flex-col">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm ring-1 ring-gray-100 overflow-hidden">
              <div className="flex border-b border-gray-100">
                <button
                  onClick={() => isAnalyzed && setActiveTab('tags')}
                  disabled={!isAnalyzed}
                  className={`flex-1 px-3 py-2 text-sm font-medium transition ${activeTab === 'tags'
                    ? 'text-primary border-b-2 border-primary'
                    : !isAnalyzed
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-600 hover:text-gray-800'
                    }`}
                >
                  Tags
                </button>
                {!IS_DEMO_MODE && (
                  <button
                    onClick={() => originalText.trim() && setActiveTab('chat')}
                    disabled={!originalText.trim()}
                    className={`flex-1 px-3 py-2 text-sm font-medium transition ${activeTab === 'chat'
                      ? 'text-primary border-b-2 border-primary'
                      : !originalText.trim()
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-gray-600 hover:text-gray-800'
                      }`}
                  >
                    Chat
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`flex-1 px-3 py-2 text-sm font-medium transition ${activeTab === 'profile'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-800'
                    }`}
                >
                  {IS_DEMO_MODE ? 'Example profile' : 'Update Profile'}
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'tags' && (
                <div className="space-y-4">
                  {/* Tag Summary - Compact version at top */}
                  {isAnalyzed && (
                    <div className="bg-white rounded-lg shadow p-2 lg:sticky lg:top-0 lg:z-10">
                      <h3 className="text-sm font-semibold text-gray-800 mb-1.5">Tag Summary</h3>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between p-1.5 rounded"
                          style={{ backgroundColor: `${colorPalette['not-familiar']}10` }}>
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded"
                              style={{ backgroundColor: colorPalette['not-familiar'] }}></div>
                            <span className="text-sm font-medium">Not Familiar</span>
                          </div>
                          <span className="text-sm font-bold">{tagCounts['not-familiar'] || 0}</span>
                        </div>

                        <div className="flex items-center justify-between p-1.5 rounded"
                          style={{ backgroundColor: `${colorPalette['somewhat-familiar']}10` }}>
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded"
                              style={{ backgroundColor: colorPalette['somewhat-familiar'] }}></div>
                            <span className="text-sm font-medium">Somewhat Familiar</span>
                          </div>
                          <span className="text-sm font-bold">{tagCounts['somewhat-familiar'] || 0}</span>
                        </div>
                      </div>

                      <div className="mt-1.5 pt-1.5 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-gray-700">Total Tagged</span>
                          <span className="text-base font-bold text-primary">{highlights.length}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Individual Tag Suggestions - Below summary */}
                  {suggestions.length > 0 && (
                    <div className="bg-white rounded-lg shadow p-3">
                      <h3 className="text-sm font-semibold text-gray-800 mb-2">
                        Tagged Phrases and Explanations
                      </h3>
                      <SuggestionsPanel
                        ref={suggestionsPanelRef}
                        suggestions={suggestions}
                        highlights={highlights}
                        onAccept={handleAccept}
                        onIgnore={handleIgnore}
                        onHover={setHoveredHighlightId}
                        hoveredId={hoveredHighlightId}
                        colorPalette={colorPalette}
                        onChangeTag={handleChangeTagClick}
                      />
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="bg-white rounded-lg shadow p-3">
                  {IS_DEMO_MODE ? (
                    <div className="space-y-2 text-sm leading-relaxed text-slate-700">
                      <h3 className="font-semibold text-slate-900">{user.name} · {preferences?.other_preferences?.accessibilitySubOption}</h3>
                      {preferences?.other_preferences?.additionalSupport && <p>{preferences.other_preferences.additionalSupport}</p>}
                      <p>This is a simulated reader. Choose another example to explore a different profile and passage.</p>
                    </div>
                  ) : <ProfileEdit />}
                </div>
              )}

              {!IS_DEMO_MODE && activeTab === 'chat' && (
                <div className="bg-white rounded-lg shadow p-3">
                  <h3 className="text-xs font-semibold text-gray-800 mb-3">Custom Instructions</h3>
                  <Chat
                    originalText={originalText}
                    onCustomRephrase={handleCustomRephrase}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RephraseTextPage;
